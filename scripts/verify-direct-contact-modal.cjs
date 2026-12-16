const { chromium } = require('playwright');
const path = require('path');

async function verifyDirectContactModal() {
  console.log('--- Starting Playwright Direct Contact Modal Verification ---');
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 960 },
  });

  await context.addCookies([
    { name: 'girisimbee_demo_auth', value: '1', domain: 'localhost', path: '/' },
  ]);

  const page = await context.newPage();
  const artifactDir = path.resolve('C:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89');

  try {
    await page.addInitScript(() => {
      try {
        localStorage.setItem('gc.legal.cookie_prefs.v1', JSON.stringify({
          necessary: true,
          functional: true,
          analytics: true,
          marketing: true,
          updatedAt: new Date().toISOString(),
        }));
      } catch (e) {}
    });

    await page.goto('http://localhost:3000', { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForTimeout(2000);

    const radarSection = page.locator('section').filter({ hasText: 'Benim Referansım' }).first();
    await radarSection.scrollIntoViewIfNeeded();
    await page.waitForTimeout(1000);

    // Make sure a pin is selected (if not, click first pin)
    const contactBtn = radarSection.locator('button', { hasText: 'İletişime Geç' }).first();
    if (await contactBtn.isDisabled()) {
      const pin = radarSection.locator('.referans-custom-pin').first();
      await pin.click();
      await page.waitForTimeout(800);
    }

    console.log('Clicking "İletişime Geç" button...');
    await contactBtn.click();
    await page.waitForTimeout(1000);

    // Wait for DirectContactModal
    const modalHeading = page.locator('text=Açık İletişim Kartı').first();
    await modalHeading.waitFor({ state: 'visible', timeout: 5000 });

    const callBtn = page.locator('a[href^="tel:"]').first();
    await callBtn.waitFor({ state: 'visible', timeout: 5000 });

    const callBtnText = await callBtn.innerText();
    console.log('Call button text:', callBtnText);

    const callBox = await callBtn.boundingBox();
    console.log('Call button dimensions:', callBox);

    // Verify it is single line: height should be around 44-54px
    if (callBox && callBox.height > 65) {
      console.warn('WARNING: Button height suggests multiple lines:', callBox.height);
    } else {
      console.log('PASSED: Button is rendered in a single row/cell with height:', callBox?.height);
    }

    // Take screenshot of the entire modal
    const modalContainer = page.locator('div.fixed.inset-0').last();
    const modalScreenshotPath = path.join(artifactDir, 'verified_direct_contact_modal.png');
    await modalContainer.screenshot({ path: modalScreenshotPath });
    console.log('Saved modal screenshot to:', modalScreenshotPath);

    // Take crop screenshot of the button
    const btnScreenshotPath = path.join(artifactDir, 'verified_hemen_ara_single_cell.png');
    await callBtn.screenshot({ path: btnScreenshotPath });
    console.log('Saved button screenshot to:', btnScreenshotPath);

    console.log('SUCCESS');
  } catch (err) {
    console.error('Error during test:', err);
    process.exitCode = 1;
  } finally {
    await browser.close();
  }
}

verifyDirectContactModal();
