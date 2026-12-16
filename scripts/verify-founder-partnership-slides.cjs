const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  
  await context.addCookies([
    { name: 'girisimbee_cookie_consent', value: 'accepted', domain: 'localhost', path: '/' },
  ]);

  const page = await context.newPage();

  try {
    console.log('Navigating to listing form with test_session=1...');
    await page.goto('http://localhost:3000/ilan/olustur?category=ortak-bul&intent=seeking&test_session=1', {
      waitUntil: 'networkidle',
      timeout: 30000,
    });
    await page.waitForTimeout(1500);

    // Slide 1: Fill title & short desc
    console.log('Filling title and shortDescription on Slide 1...');
    await page.locator('#core-title').fill('Restoran Projesi İçin İşletmeci ve Sermaye Ortağı');
    await page.locator('#core-short-desc').fill('Kadıköy bölgesinde açılacak konsept restoran projemiz için deneyimli işletmeci ortak arıyoruz.');
    await page.waitForTimeout(600);

    // Click next to Slide 2 (Sektör)
    console.log('Clicking "Sonraki soru" to go to Sektör slide...');
    const nextBtn = page.locator('button[aria-label="Sonraki soru"]').first();
    await nextBtn.click();
    await page.waitForTimeout(800);

    // Select Sector
    console.log('Selecting sector on Slide 2...');
    const sectorCombobox = page.locator('button[role="combobox"]').first();
    if (await sectorCombobox.isVisible()) {
      await sectorCombobox.click();
      await page.waitForTimeout(500);
      const sectorOption = page.locator('[role="option"], [cmdk-item]').first();
      await sectorOption.click();
      await page.waitForTimeout(600);
    }

    // Advance to Step 2
    console.log('Clicking button to advance to Step 2 (Ortaklık Tipi)...');
    const completeStepBtn = page.locator('button[aria-label="Sonraki adıma geç"], button:has-text("Devam Et")').first();
    await completeStepBtn.click();
    await page.waitForTimeout(2000);

    // Check ConversationalStepSlides elements on Step 2
    const slideEyebrow = page.getByText('Ortaklık Modelleri').first();
    console.log('Slide eyebrow "Ortaklık Modelleri" visible:', await slideEyebrow.isVisible());

    const slideQuestion = page.getByText('Aradığınız ortaklık modelleri ve türleri nelerdir?').first();
    console.log('Slide question visible:', await slideQuestion.isVisible());

    // Check combobox
    const combobox = page.locator('button[role="combobox"]').first();
    console.log('Combobox visible on Step 2:', await combobox.isVisible());
    if (await combobox.isVisible()) {
      console.log('Combobox text:', (await combobox.innerText()).trim());
      await combobox.click();
      await page.waitForTimeout(600);
      const items = await page.locator('[role="option"], [cmdk-item]').allInnerTexts();
      console.log(`Dropdown list has ${items.length} items. First 5:`, items.slice(0, 5));
    }

    // Take screenshot of Step 2
    const screenshotPath = path.join(__dirname, '..', 'verified_ortaklik_step2_slides.png');
    await page.screenshot({ path: screenshotPath, fullPage: false });
    console.log('Screenshot successfully saved to:', screenshotPath);

  } catch (err) {
    console.error('Error during verification:', err);
  } finally {
    await browser.close();
  }
})();
