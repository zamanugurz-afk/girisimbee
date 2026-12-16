const { chromium } = require('playwright');
const path = require('path');

async function test() {
  const artifactDir = 'C:\\Users\\ugurz\\.gemini\\antigravity\\brain\\d4e2842a-8184-474a-96e2-b38ecfd6ee7c';
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto('http://localhost:3000/zamansigorta', { waitUntil: 'networkidle' });

  // Hover over the first navbar item
  const navItem = page.locator('nav button').first();
  await navItem.hover();
  await page.waitForTimeout(600);

  await page.screenshot({ path: path.join(artifactDir, 'audit_header_dropdown.png') });
  console.log('Saved audit_header_dropdown.png');
  await browser.close();
}
test().catch(console.error);
