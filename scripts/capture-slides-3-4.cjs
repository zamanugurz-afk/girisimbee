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

    // Step 2 Slide 1: Select 'Aranan ortak tipi'
    const comboboxes1 = page.locator('button[role="combobox"]');
    const partnerTypeBtn = comboboxes1.nth(1);
    if (await partnerTypeBtn.isVisible()) {
      await partnerTypeBtn.click();
      await page.waitForTimeout(400);
      await page.locator('[role="option"], [cmdk-item]').first().click();
      await page.waitForTimeout(600);
    }

    // Click next to Slide 2
    const nextBtnSlide1 = page.locator('button[aria-label="Sonraki soru"]').first();
    if (await nextBtnSlide1.isVisible()) {
      await nextBtnSlide1.click();
      await page.waitForTimeout(800);
    }

    // Now on Slide 2: Select 'Ortaklık Aşaması' and 'Taahhüt'
    const stageBtn = page.locator('button[role="combobox"]').first();
    if (await stageBtn.isVisible()) {
      await stageBtn.click();
      await page.waitForTimeout(400);
      await page.locator('[role="option"], [cmdk-item]').first().click();
      await page.waitForTimeout(600);
    }

    const commitmentBtn = page.locator('button[role="combobox"]').nth(1);
    if (await commitmentBtn.isVisible()) {
      await commitmentBtn.click();
      await page.waitForTimeout(400);
      await page.locator('[role="option"], [cmdk-item]').first().click();
      await page.waitForTimeout(600);
    }

    // Click next to Slide 3
    const nextBtnSlide2 = page.locator('button[aria-label="Sonraki soru"]').first();
    if (await nextBtnSlide2.isVisible()) {
      await nextBtnSlide2.click();
      await page.waitForTimeout(800);
    }

    // Slide 3: Mesleki ve Alan Uzmanlıkları
    console.log('Capturing Slide 3...');
    await page.screenshot({ path: path.join(__dirname, '..', 'verified_slide3_paired.png'), fullPage: false });

    // Click next to Slide 4
    const nextBtnSlide3 = page.locator('button[aria-label="Sonraki soru"]').first();
    if (await nextBtnSlide3.isVisible()) {
      await nextBtnSlide3.click();
      await page.waitForTimeout(800);
    }

    // Slide 4: Teknik ve Araç Yetkinlikleri
    console.log('Capturing Slide 4...');
    await page.screenshot({ path: path.join(__dirname, '..', 'verified_slide4_paired.png'), fullPage: false });

    console.log('Done capturing paired slides 3 & 4!');
  } catch (err) {
    console.error('Error:', err);
    process.exitCode = 1;
  } finally {
    await browser.close();
  }
})();
