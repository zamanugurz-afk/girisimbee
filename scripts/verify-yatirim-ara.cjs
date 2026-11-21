const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

async function main() {
  console.log('--- STARTING PLAYWRIGHT VERIFICATION FOR YATIRIM ARIYORUM ---');
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    locale: 'tr-TR',
  });

  await context.addCookies([
    { name: 'gb_preview', value: '1', domain: 'localhost', path: '/' },
  ]);

  const page = await context.newPage();
  const evidenceDir = path.join(
    'C:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89/trend_evidence',
  );
  if (!fs.existsSync(evidenceDir)) {
    fs.mkdirSync(evidenceDir, { recursive: true });
  }

  // 1. Verify /ilan/olustur Hub Cards
  console.log('[1/4] Checking /ilan/olustur Hub Cards...');
  await page.goto('http://localhost:3000/ilan/olustur', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);

  const hubScreenshot = path.join(evidenceDir, 'verified-create-listing-hub-yatirim.png');
  await page.screenshot({ path: hubScreenshot, fullPage: false });
  console.log('Saved create listing hub screenshot:', hubScreenshot);

  const hasInvestmentHubCard = await page.getByText('Girişim Yatırımı').first().isVisible().catch(() => false);
  console.log('Girişim Yatırımı Hub Card visible:', hasInvestmentHubCard);

  // 2. Form steps on /ilan/olustur?category=yatirim-ara
  console.log('[2/4] Checking /ilan/olustur?category=yatirim-ara Form Steps...');
  await page.goto('http://localhost:3000/ilan/olustur?category=yatirim-ara', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);

  const wizardScreenshot = path.join(evidenceDir, 'verified-create-listing-wizard-yatirim.png');
  await page.screenshot({ path: wizardScreenshot, fullPage: false });
  console.log('Saved create listing wizard screenshot:', wizardScreenshot);

  // 3. /kategori/yatirim-ara Browse Page
  console.log('[3/4] Checking /kategori/yatirim-ara Browse Page...');
  await page.goto('http://localhost:3000/kategori/yatirim-ara', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1500);

  const browseScreenshot = path.join(evidenceDir, 'verified-kategori-yatirim-ara.png');
  await page.screenshot({ path: browseScreenshot, fullPage: false });
  console.log('Saved /kategori/yatirim-ara screenshot:', browseScreenshot);

  // 4. Detail page: /ilan/b2b-lojistik-rota-optimizasyonu-yapan-yapay-zeka-s-1
  console.log('[4/4] Checking Investment Detail Page...');
  const detailUrl = 'http://localhost:3000/ilan/b2b-lojistik-rota-optimizasyonu-yapan-yapay-zeka-s-1';
  await page.goto(detailUrl, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1500);

  const detailScreenshot = path.join(evidenceDir, 'verified-investment-detail-2column.png');
  await page.screenshot({ path: detailScreenshot, fullPage: false });
  console.log('Saved investment detail screenshot:', detailScreenshot);

  // Click on "Yatırım Teklifi / İletişim Gönder" button to test dialog
  console.log('Testing contact dialog modal on click...');
  const contactBtn = page.getByRole('button', { name: /Yatırım Teklifi|İletişim/i }).first();
  if (await contactBtn.isVisible().catch(() => false)) {
    await contactBtn.click();
    await page.waitForTimeout(600);
    const dialogScreenshot = path.join(evidenceDir, 'verified-investment-contact-dialog.png');
    await page.screenshot({ path: dialogScreenshot, fullPage: false });
    console.log('Saved contact dialog screenshot:', dialogScreenshot);
  }

  const hasBackLink = await page.getByText('Yatırım Menüsüne Dön').first().isVisible().catch(() => false);
  const hasInvestmentTerms = await page.getByText('Yatırım Şartları').first().isVisible().catch(() => false);
  const hasExecutiveSummary = await page.getByText('Yönetici Özeti').first().isVisible().catch(() => false);
  const hasProblem = await page.getByText('Çözülen Problem').first().isVisible().catch(() => false);
  const hasSolution = await page.getByText('Sunulan Çözüm').first().isVisible().catch(() => false);

  console.log('\n========================================');
  console.log('--- EMPIRICAL VERIFICATION REPORT ---');
  console.log('Hub Card "Girişim Yatırımı":', hasInvestmentHubCard ? 'PASS' : 'FAIL');
  console.log('Back Link "Yatırım Menüsüne Dön":', hasBackLink ? 'PASS' : 'FAIL');
  console.log('Aside "Yatırım Şartları":', hasInvestmentTerms ? 'PASS' : 'FAIL');
  console.log('Section "Yönetici Özeti & Girişim Tezi":', hasExecutiveSummary ? 'PASS' : 'FAIL');
  console.log('Section "Çözülen Problem":', hasProblem ? 'PASS' : 'FAIL');
  console.log('Section "Sunulan Çözüm":', hasSolution ? 'PASS' : 'FAIL');
  console.log('========================================\n');

  await browser.close();
}

main().catch((err) => {
  console.error('Playwright verification error:', err);
  process.exit(1);
});
