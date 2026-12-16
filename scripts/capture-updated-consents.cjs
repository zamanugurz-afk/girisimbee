const { chromium } = require('playwright');
const path = require('path');

async function capture() {
  const artifactDir = 'C:\\Users\\ugurz\\.gemini\\antigravity\\brain\\5b7b8069-729e-408c-8c11-b14920753e89';

  console.log('Starting Playwright browser for legal consents capture...');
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
    console.log('Navigating to http://localhost:3000/referans?action=leave-card...');
    await page.goto('http://localhost:3000/referans?action=leave-card', { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForTimeout(1500);

    const heading = page.locator('h2:has-text("Esnaf Çemberine Kartvizitini Bırak")');
    await heading.waitFor({ state: 'visible', timeout: 10000 });

    const modal = page.locator('.max-w-5xl').first();
    const modalShot = path.join(artifactDir, 'updated_leave_card_modal_consents.png');
    await modal.screenshot({ path: modalShot });
    console.log('Captured updated modal consents screenshot:', modalShot);

    // Zoom in on the legal box
    const legalBox = page.locator('div.w-full.max-w-\\[340px\\]').first();
    if (await legalBox.isVisible()) {
      const legalBoxShot = path.join(artifactDir, 'updated_legal_consents_box.png');
      await legalBox.screenshot({ path: legalBoxShot });
      console.log('Captured zoomed legal box screenshot:', legalBoxShot);
    }

    console.log('Done!');
  } catch (err) {
    console.error('Error during capture:', err);
  } finally {
    await browser.close();
  }
}

capture();
