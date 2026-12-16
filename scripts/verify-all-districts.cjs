const { chromium } = require('playwright');
const path = require('path');

async function verifyAllDistrictsOption() {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  try {
    console.log('Navigating to http://localhost:3000...');
    await page.goto('http://localhost:3000', { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForTimeout(2500);

    const referansSection = page.locator('#referans-section');
    await referansSection.scrollIntoViewIfNeeded();
    await page.waitForTimeout(1500);

    // Find the district dropdown in Referansım Radarı
    const districtSelect = referansSection.locator('select[aria-label="İlçe Seçimi"]');
    const firstOption = await districtSelect.locator('option').first().innerText();
    console.log(`First district option: "${firstOption}" (expected "Tümü")`);

    // Select "Tümü"
    console.log('Selecting "all" (Tümü)...');
    await districtSelect.selectOption('all');
    // Allow flyTo and tile loading to complete
    await page.waitForTimeout(3000);

    const screenshotPath = path.join(
      'C:\\Users\\ugurz\\.gemini\\antigravity\\brain\\5b7b8069-729e-408c-8c11-b14920753e89',
      'referansim_tumu_full_city.png'
    );
    await referansSection.screenshot({ path: screenshotPath });
    console.log(`Screenshot saved to ${screenshotPath}`);

    if (firstOption === 'Tümü') {
      console.log('SUCCESS: "Tümü" option is present and works properly!');
    } else {
      console.error('FAILURE: First option is not "Tümü"');
    }
  } catch (err) {
    console.error('Error during verification:', err);
  } finally {
    await browser.close();
  }
}

verifyAllDistrictsOption();
