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
    await page.goto('http://localhost:3000/ilan/olustur?category=ortak-bul&intent=seeking&test_session=1', {
      waitUntil: 'networkidle',
      timeout: 30000,
    });
    await page.waitForTimeout(1000);

    // Slide 1
    await page.locator('#core-title').fill('B2B SaaS Projemiz İçin Teknik Kurucu Ortak (CTO) Arıyoruz');
    await page.locator('#core-short-desc').fill('Yapay zeka tabanlı B2B SaaS platformumuz için kurucu ortak arıyoruz.');
    await page.waitForTimeout(500);

    // Slide 2 Sektör
    await page.locator('button[aria-label="Sonraki soru"]').first().click();
    await page.waitForTimeout(500);

    const sectorCombobox = page.locator('button[role="combobox"]').first();
    if (await sectorCombobox.isVisible()) {
      await sectorCombobox.click();
      await page.waitForTimeout(400);
      await page.locator('[role="option"], [cmdk-item]').first().click();
      await page.waitForTimeout(500);
    }

    // Step 2
    await page.locator('button[aria-label="Sonraki adıma geç"], button:has-text("Devam Et")').first().click();
    await page.waitForTimeout(1500);

    // Slide 1 of Step 2: Select 'Aranan ortak tipi'
    const partnerTypeCombobox = page.locator('button[role="combobox"]').nth(1);
    if (await partnerTypeCombobox.isVisible()) {
      await partnerTypeCombobox.click();
      await page.waitForTimeout(400);
      await page.locator('[role="option"], [cmdk-item]').first().click();
      await page.waitForTimeout(600);
    }

    // Now on Slide 2: fill Ortaklık Aşaması and Taahhüt
    const stageCombobox = page.locator('button[role="combobox"]').first();
    if (await stageCombobox.isVisible()) {
      await stageCombobox.click();
      await page.waitForTimeout(400);
      await page.locator('[role="option"], [cmdk-item]').first().click();
      await page.waitForTimeout(600);
    }

    const commitmentCombobox = page.locator('button[role="combobox"]').nth(1);
    if (await commitmentCombobox.isVisible()) {
      await commitmentCombobox.click();
      await page.waitForTimeout(400);
      await page.locator('[role="option"], [cmdk-item]').first().click();
      await page.waitForTimeout(600);
    }

    // Click next to Slide 3
    const nextBtn1 = page.locator('button[aria-label="Sonraki soru"]').first();
    if (await nextBtn1.isVisible()) {
      await nextBtn1.click();
      await page.waitForTimeout(800);
    }

    // Capture Slide 3
    await page.screenshot({ path: path.join(__dirname, '..', 'verified_slide3_paired.png'), fullPage: false });
    console.log('Saved verified_slide3_paired.png');

    // Click next to Slide 4
    const nextBtn2 = page.locator('button[aria-label="Sonraki soru"]').first();
    if (await nextBtn2.isVisible()) {
      await nextBtn2.click();
      await page.waitForTimeout(800);
    }

    // Capture Slide 4
    await page.screenshot({ path: path.join(__dirname, '..', 'verified_slide4_paired.png'), fullPage: false });
    console.log('Saved verified_slide4_paired.png');

  } catch (err) {
    console.error('Error:', err);
    process.exitCode = 1;
  } finally {
    await browser.close();
  }
})();
