const { chromium } = require('playwright');
const path = require('path');

async function testShowcase() {
  const artifactDir = 'C:\\Users\\ugurz\\.gemini\\antigravity\\brain\\d4e2842a-8184-474a-96e2-b38ecfd6ee7c';
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto('http://localhost:3000/zamansigorta', { waitUntil: 'networkidle' });

  // Scroll to showcase section
  const section = page.locator('#sigorta-urun-studyo');
  await section.scrollIntoViewIfNeeded();
  await page.waitForTimeout(600);

  // Take screenshot of the showcase card
  const card = page.locator('#sigorta-urun-studyo > div');
  await card.screenshot({ path: path.join(artifactDir, 'audit_showcase_clean.png') });
  console.log('Saved audit_showcase_clean.png');

  // Also test clicking other tabs (e.g. Trafik, DASK)
  const trafikTab = page.locator('#sigorta-urun-studyo button:has-text("Trafik")').first();
  await trafikTab.click();
  await page.waitForTimeout(300);
  await card.screenshot({ path: path.join(artifactDir, 'audit_showcase_trafik.png') });
  console.log('Saved audit_showcase_trafik.png');

  await browser.close();
  console.log('Showcase verification finished successfully.');
}
testShowcase().catch(console.error);
