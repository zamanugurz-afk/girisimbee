const { chromium } = require('playwright');

async function testMapZoom() {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto('http://localhost:3000', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2000);

  const referansSection = page.locator('#referans-section');
  await referansSection.scrollIntoViewIfNeeded();
  await page.waitForTimeout(1000);

  const districtSelect = referansSection.locator('select[aria-label="İlçe Seçimi"]');
  console.log('Current value before select:', await districtSelect.inputValue());

  await districtSelect.selectOption('all');
  await page.waitForTimeout(2000);

  console.log('Current value after select:', await districtSelect.inputValue());

  // Check map leaflet state
  const mapState = await page.evaluate(() => {
    const mapEl = document.querySelector('#referans-section .leaflet-container');
    // @ts-ignore
    const leafletMap = mapEl ? Object.values(mapEl).find(v => v && v._leaflet_id && v.getZoom) : null;
    return {
      hasMap: !!mapEl,
    };
  });
  console.log('Map state:', mapState);

  await page.screenshot({ path: 'test_all_selected.png' });
  await browser.close();
}

testMapZoom();
