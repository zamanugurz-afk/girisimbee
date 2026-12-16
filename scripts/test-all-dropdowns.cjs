const { chromium } = require('playwright');
const path = require('path');

async function testAll() {
  const artifactDir = 'C:\\Users\\ugurz\\.gemini\\antigravity\\brain\\d4e2842a-8184-474a-96e2-b38ecfd6ee7c';
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto('http://localhost:3000/zamansigorta', { waitUntil: 'networkidle' });

  const categories = ['Araç', 'Ev & Konut', 'Sağlık', 'Hayat & BES', 'Özel Güvenceler'];

  for (const cat of categories) {
    const btn = page.locator(`nav button:has-text("${cat}")`).first();
    await btn.hover();
    await page.waitForTimeout(300);

    // Check if 'Tüm Branşlar' is present anywhere on page
    const count = await page.locator('text="Tüm Branşlar"').count();
    console.log(`Dropdown ${cat}: Tüm Branşlar count = ${count}`);
  }

  // Screenshot Özel Güvenceler (the largest category with 6 items)
  const ozelBtn = page.locator('nav button:has-text("Özel Güvenceler")').first();
  await ozelBtn.hover();
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(artifactDir, 'audit_header_dropdown_ozel.png') });
  console.log('Saved audit_header_dropdown_ozel.png');

  await browser.close();
  console.log('All dropdowns tested successfully.');
}
testAll().catch(console.error);
