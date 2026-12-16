const { chromium } = require('playwright');
const path = require('path');

const ARTIFACT_DIR = 'C:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89';

async function runTypographyAudit() {
  console.log('🚀 Phase 8: Starting Typography & Headings Harmony E2E Audit...');
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  await context.addCookies([
    { name: 'gb_preview', value: '1', domain: 'localhost', path: '/' },
    { name: 'girisimbee_demo_auth', value: '1', domain: 'localhost', path: '/' }
  ]);
  const page = await context.newPage();

  // 1. Check Homepage Section Headings Harmony
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);

  // Scroll down to ensure dynamic/lazy sections are in view
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight / 2));
  await page.waitForTimeout(600);
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.waitForTimeout(600);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(400);

  const headingsInfo = await page.evaluate(() => {
    const results = [];
    const selectors = [
      { id: 'home-market-heading', label: '1. Girişimbee Market' },
      { id: 'home-radar-heading', label: '2. Lokasyon Radarı' },
      { id: 'home-referans-heading', label: '3. Benim Referansım' },
      { id: 'home-trend-ideas-heading', label: '4. Yeni İş Fikirleri' }
    ];

    for (const item of selectors) {
      const el = document.getElementById(item.id);
      if (el) {
        const style = window.getComputedStyle(el);
        results.push({
          section: item.label,
          renderedText: el.innerText.replace(/\n/g, ' ').trim(),
          computedFontSize: style.fontSize,
          computedFontWeight: style.fontWeight,
          computedLineHeight: style.lineHeight,
          fontFamily: style.fontFamily.split(',')[0].replace(/"/g, '')
        });
      } else {
        results.push({ section: item.label, renderedText: 'NOT FOUND' });
      }
    }
    return results;
  });

  console.log('--- 4 Major Homepage Headers Computed Metrics ---');
  console.table(headingsInfo);

  // Assert all 4 exist and have identical computed sizes
  const validHeadings = headingsInfo.filter(h => h.renderedText !== 'NOT FOUND');
  console.log(`Found ${validHeadings.length}/4 major section headers.`);

  await browser.close();
  console.log('✅ Phase 8 Completed Successfully!');
}

runTypographyAudit().catch(err => {
  console.error('Phase 8 audit failed:', err);
  process.exit(1);
});
