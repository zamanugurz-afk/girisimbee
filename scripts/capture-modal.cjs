const { chromium } = require('playwright');
const path = require('path');

async function run() {
  const artifactDir = 'C:\\Users\\ugurz\\.gemini\\antigravity\\brain\\d4e2842a-8184-474a-96e2-b38ecfd6ee7c';
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto('http://localhost:3000/zamansigorta', { waitUntil: 'networkidle' });
  
  // Click on the house hotspot to open DASK modal
  const houseHotspot = page.locator('[aria-label="Modern Konut ve DASK"]').first();
  await houseHotspot.click({ force: true });
  await page.waitForTimeout(1000);
  
  await page.screenshot({ path: path.join(artifactDir, 'audit_modal_dask_clean.png') });
  console.log('Saved audit_modal_dask_clean.png');

  // Close modal
  await page.locator('button[aria-label="Kapat"]').first().click();
  await page.waitForTimeout(500);

  // Click on couple to open Elderly (BES/Sağlık) modal
  const coupleHotspot = page.locator('[aria-label="Yaşlılar - Bireysel Emeklilik ve Sağlık"]').first();
  await coupleHotspot.click({ force: true });
  await page.waitForTimeout(1000);

  await page.screenshot({ path: path.join(artifactDir, 'audit_modal_elderly_clean.png') });
  console.log('Saved audit_modal_elderly_clean.png');

  await browser.close();
}
run().catch(console.error);
