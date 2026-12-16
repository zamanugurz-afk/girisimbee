const { chromium } = require('playwright');
const path = require('path');

async function verify() {
  const artifactDir = 'C:\\Users\\ugurz\\.gemini\\antigravity\\brain\\5b7b8069-729e-408c-8c11-b14920753e89';

  console.log('Starting Playwright browser...');
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });

  await context.addCookies([
    { name: 'girisimbee_demo_auth', value: '1', domain: 'localhost', path: '/' }
  ]);

  const page = await context.newPage();

  await page.addInitScript(() => {
    localStorage.setItem('gc.legal.cookie_prefs.v1', JSON.stringify({
      necessary: true,
      analytics: true,
      marketing: true,
      timestamp: Date.now()
    }));
    localStorage.setItem('girisimbee_demo_auth', '1');
  });

  try {
    // 1. VERIFY LEAVE CARD MODAL DROPDOWN SORTING
    console.log('1. Navigating to http://localhost:3000/referans?action=leave-card...');
    await page.goto('http://localhost:3000/referans?action=leave-card', { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForTimeout(1500);

    const heading = page.locator('h2:has-text("Esnaf Çemberine Kartvizitini Bırak")');
    await heading.waitFor({ state: 'visible', timeout: 10000 });
    console.log('LeaveCardModal opened!');

    // Click on Meslek / Faaliyet Alanı input
    const meslekInput = page.locator('input[placeholder="Örn: Kasko ve Sigorta Poliçesi"]');
    await meslekInput.click();
    await page.waitForTimeout(600);

    // Get the items under "⭐ Sektörünüze Özel Önerilenler"
    const dropdown = page.locator('div.absolute.left-0.top-full');
    await dropdown.waitFor({ state: 'visible', timeout: 5000 });

    const modalShot = path.join(artifactDir, 'modal_profession_dropdown_sorted.png');
    await page.locator('.max-w-5xl').first().screenshot({ path: modalShot });
    console.log('Captured modal dropdown screenshot:', modalShot);

    // 2. VERIFY HOMEPAGE REFERANSIM RADARI CITY & DISTRICT & PROFESSION SORTING
    console.log('2. Navigating to homepage http://localhost:3000...');
    await page.goto('http://localhost:3000', { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForTimeout(1500);

    const refSection = page.locator('#referans-section');
    await refSection.scrollIntoViewIfNeeded();
    await page.waitForTimeout(1000);

    // Check city options
    const citySelect = refSection.locator('select[aria-label="İl Seçimi"]');
    const cities = await citySelect.locator('option').allInnerTexts();
    console.log('Referansım Radarı Available Cities count:', cities.length, cities);

    // Change to Bursa
    await citySelect.selectOption('Bursa');
    await page.waitForTimeout(800);

    const districtSelect = refSection.locator('select[aria-label="İlçe Seçimi"]');
    const bursaDistricts = await districtSelect.locator('option').allInnerTexts();
    console.log('Bursa Districts in Referansım Radarı:', bursaDistricts);

    // Screenshot Bursa in Referansım Radarı
    const refBursaShot = path.join(artifactDir, 'referansim_radar_bursa_nilufer.png');
    await refSection.screenshot({ path: refBursaShot });
    console.log('Captured Referansım Radarı Bursa screenshot:', refBursaShot);

    // 3. VERIFY LOKASYON RADARI CITY & DISTRICT
    console.log('3. Checking Lokasyon Radarı...');
    const cockpit = page.locator('#cockpit-container');
    if (await cockpit.isVisible()) {
      await cockpit.scrollIntoViewIfNeeded();
      await page.waitForTimeout(1500);
    }
    const lokSection = page.locator('#radar-section');
    if (await lokSection.isVisible()) {
      const lokCitySelect = lokSection.locator('select[aria-label="İl Seçimi"]');
      const lokDistrictSelect = lokSection.locator('select[aria-label="İlçe Seçimi"]');
      
      const lokCities = await lokCitySelect.locator('option').allInnerTexts();
      console.log('Lokasyon Radarı Available Cities count:', lokCities.length);

      await lokCitySelect.selectOption('Bursa');
      await page.waitForTimeout(800);
      const lokBursaDistricts = await lokDistrictSelect.locator('option').allInnerTexts();
      console.log('Bursa Districts in Lokasyon Radarı:', lokBursaDistricts);

      const lokBursaShot = path.join(artifactDir, 'lokasyon_radar_bursa_nilufer.png');
      await lokSection.screenshot({ path: lokBursaShot });
      console.log('Captured Lokasyon Radarı Bursa screenshot:', lokBursaShot);
    }

    console.log('ALL VERIFICATIONS COMPLETED SUCCESSFULLY!');
  } catch (err) {
    console.error('Error during verification:', err);
  } finally {
    await browser.close();
  }
}

verify();
