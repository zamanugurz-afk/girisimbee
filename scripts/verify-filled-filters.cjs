const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 }
  });
  const page = await context.newPage();

  await page.addInitScript(() => {
    localStorage.setItem('gc.legal.cookie_prefs.v1', JSON.stringify({
      necessary: true,
      analytics: true,
      marketing: true,
      timestamp: Date.now()
    }));
  });

  console.log('Navigating to http://localhost:3000...');
  await page.goto('http://localhost:3000', { waitUntil: 'domcontentloaded', timeout: 30000 });
  await page.waitForTimeout(2000);

  const artifactDir = 'C:\\Users\\ugurz\\.gemini\\antigravity\\brain\\5b7b8069-729e-408c-8c11-b14920753e89';

  // 1. Lokasyon Radar
  console.log('1. Checking Lokasyon Radar...');
  const cockpit = page.locator('#cockpit-container');
  await cockpit.scrollIntoViewIfNeeded();
  await page.waitForTimeout(2000);

  const lokasyon = page.locator('#radar-section');
  await lokasyon.waitFor({ state: 'visible', timeout: 15000 });

  const lokCityOptions = await lokasyon.locator('select[aria-label="İl Seçimi"] option').allTextContents();
  const lokDistrictOptions = await lokasyon.locator('select[aria-label="İlçe Seçimi"] option').allTextContents();
  console.log('Lokasyon Radar Available Cities:', lokCityOptions);
  console.log('Lokasyon Radar Available Districts (for İstanbul):', lokDistrictOptions);

  // Check sector counts in Lokasyon Radar
  const sectorCountPills = await lokasyon.locator('.lg\\:col-span-3 .overflow-y-auto button span.border').allTextContents();
  console.log('Lokasyon Sector Counts (first 10):', sectorCountPills.slice(0, 10));
  const hasZeroSector = sectorCountPills.some(t => t.trim() === '0');
  console.log('Has any 0 sector count:', hasZeroSector);

  await lokasyon.screenshot({ path: path.join(artifactDir, 'lokasyon_radar_filled_only.png') });
  const lokLeftCol = lokasyon.locator('.lg\\:col-span-3').first();
  await lokLeftCol.screenshot({ path: path.join(artifactDir, 'lokasyon_left_col_filled_only.png') });

  // 2. Referansim Radar
  console.log('2. Checking Referansim Radar...');
  const referans = page.locator('#referans-section');
  await referans.scrollIntoViewIfNeeded();
  await page.waitForTimeout(2000);

  const refCityOptions = await referans.locator('select[aria-label="İl Seçimi"] option').allTextContents();
  const refDistrictOptions = await referans.locator('select[aria-label="İlçe Seçimi"] option').allTextContents();
  console.log('Referansim Radar Available Cities:', refCityOptions);
  console.log('Referansim Radar Available Districts (for İstanbul):', refDistrictOptions);

  // Check profession counts in Referansim Radar
  const profCountPills = await referans.locator('.lg\\:col-span-3 .overflow-y-auto button span.rounded-full').allTextContents();
  console.log('Referansim Profession Counts:', profCountPills);
  const hasZeroProf = profCountPills.some(t => t.trim() === '0');
  console.log('Has any 0 profession count:', hasZeroProf);

  await referans.screenshot({ path: path.join(artifactDir, 'referansim_radar_filled_only.png') });
  const refLeftCol = referans.locator('.lg\\:col-span-3').first();
  await refLeftCol.screenshot({ path: path.join(artifactDir, 'referansim_left_col_filled_only.png') });

  await browser.close();
  console.log('Done verification!');
})();
