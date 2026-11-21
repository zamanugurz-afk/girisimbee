const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

async function capture() {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const outDir = 'C:\\Users\\ugurz\\.gemini\\antigravity\\brain\\5b7b8069-729e-408c-8c11-b14920753e89\\trend_evidence';
  if (!fs.existsSync(outDir)) {
    fs.mkdirSync(outDir, { recursive: true });
  }

  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  
  // 1. Home page trend ideas section
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle', timeout: 30000 });
  const trendSection = await page.$('#trend-ideas-section');
  if (trendSection) {
    await trendSection.screenshot({ path: path.join(outDir, 'home-trend-section.png') });
    console.log('Captured home-trend-section.png');
  }

  // 2. Trend ideas catalog page
  await page.goto('http://localhost:3000/trend-fikirler', { waitUntil: 'networkidle', timeout: 30000 });
  await page.screenshot({ path: path.join(outDir, 'trend-catalog-page.png'), fullPage: false });
  console.log('Captured trend-catalog-page.png');

  // 3. One detail page
  await page.goto('http://localhost:3000/trend-fikirler/soguk-zincir-mikro-lojistik', { waitUntil: 'networkidle', timeout: 30000 });
  await page.screenshot({ path: path.join(outDir, 'trend-detail-page.png'), fullPage: false });
  console.log('Captured trend-detail-page.png');

  await browser.close();
  console.log('Done captures');
}

capture().catch(err => {
  console.error(err);
  process.exit(1);
});
