const { chromium } = require('playwright');
const path = require('path');

async function testBranches() {
  const artifactDir = 'C:\\Users\\ugurz\\.gemini\\antigravity\\brain\\d4e2842a-8184-474a-96e2-b38ecfd6ee7c';
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 1366, height: 768 } });
  await page.goto('http://localhost:3000/zamansigorta', { waitUntil: 'networkidle' });

  // Open modal
  const centerBtn = page.locator('button[title*="Arayalım"]').first();
  await centerBtn.click({ force: true });
  await page.waitForTimeout(600);

  // Click DASK pill inside modal overlay
  const modal = page.locator('.fixed.z-\\[99999\\]');
  await modal.locator('button:has-text("DASK")').click({ force: true });
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(artifactDir, 'audit_callback_modal_dask_768p.png') });
  console.log('Saved audit_callback_modal_dask_768p.png');

  // Click BES pill inside modal overlay
  await modal.locator('button:has-text("BES")').click({ force: true });
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(artifactDir, 'audit_callback_modal_bes_768p.png') });
  console.log('Saved audit_callback_modal_bes_768p.png');

  await browser.close();
  console.log('Branch testing finished successfully.');
}

testBranches().catch(console.error);
