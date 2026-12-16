const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 }
  });
  const page = await context.newPage();

  // Set cookie preferences to avoid cookie popup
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

  // 1. Scroll to Cockpit Container
  console.log('1. Scrolling to #cockpit-container...');
  const cockpit = page.locator('#cockpit-container');
  await cockpit.waitFor({ state: 'attached', timeout: 10000 });
  await cockpit.scrollIntoViewIfNeeded();
  await page.waitForTimeout(2000);

  // 2. Lokasyon Radar Section should be visible
  const lokasyonSection = page.locator('#radar-section');
  await lokasyonSection.waitFor({ state: 'visible', timeout: 15000 });
  await page.waitForTimeout(1500);

  // Check İl and İlçe selects
  const citySelect = lokasyonSection.locator('select[aria-label="İl Seçimi"]');
  const districtSelect = lokasyonSection.locator('select[aria-label="İlçe Seçimi"]');

  const initialCity = await citySelect.inputValue();
  const initialDistrict = await districtSelect.inputValue();
  console.log(`Lokasyon Radarı Initial: City=${initialCity}, District=${initialDistrict}`);

  // Screenshot Lokasyon Radar with default İstanbul / Kadıköy
  await lokasyonSection.screenshot({
    path: path.join(artifactDir, 'lokasyon_radar_with_city_district.png')
  });
  console.log('Saved lokasyon_radar_with_city_district.png');

  // Sol Sütun screenshot
  const leftCol = lokasyonSection.locator('.lg\\:col-span-3').first();
  await leftCol.screenshot({
    path: path.join(artifactDir, 'lokasyon_left_col_with_city_district.png')
  });
  console.log('Saved lokasyon_left_col_with_city_district.png');

  // Change City to İzmir
  console.log('Selecting İzmir...');
  await citySelect.selectOption('İzmir');
  await page.waitForTimeout(1500);

  const updatedCity = await citySelect.inputValue();
  const updatedDistrict = await districtSelect.inputValue();
  console.log(`Lokasyon Radarı After Change: City=${updatedCity}, District=${updatedDistrict}`);

  await lokasyonSection.screenshot({
    path: path.join(artifactDir, 'lokasyon_radar_izmir.png')
  });
  console.log('Saved lokasyon_radar_izmir.png');

  await browser.close();
  console.log('Done verification!');
})();
