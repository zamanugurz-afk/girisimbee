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

    // Slide 2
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

    // Click left tab 4 directly: "Teknik ve Araç Yetkinlikleri"
    console.log('Clicking tab 4 directly: Teknik ve Araç Yetkinlikleri...');
    const tab4 = page.locator('button:has-text("Teknik ve Araç Yetkinlikleri")').first();
    if (await tab4.isVisible()) {
      await tab4.click();
      await page.waitForTimeout(800);
    }

    await page.screenshot({ path: path.join(__dirname, '..', 'verified_slide4_exact.png'), fullPage: false });
    console.log('Saved verified_slide4_exact.png');

    // Click left tab 3 directly: "Mesleki ve Alan Uzmanlıkları"
    console.log('Clicking tab 3 directly: Mesleki ve Alan Uzmanlıkları...');
    const tab3 = page.locator('button:has-text("Mesleki ve Alan Uzmanlıkları")').first();
    if (await tab3.isVisible()) {
      await tab3.click();
      await page.waitForTimeout(800);
    }

    await page.screenshot({ path: path.join(__dirname, '..', 'verified_slide3_exact.png'), fullPage: false });
    console.log('Saved verified_slide3_exact.png');

  } catch (err) {
    console.error(err);
    process.exitCode = 1;
  } finally {
    await browser.close();
  }
})();
